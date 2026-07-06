import React, { useState, useEffect } from "react";
import { 
  Users, FileText, Briefcase, TrendingUp, Plus, Search, Filter, 
  Eye, Check, ShieldCheck, ListOrdered, ChevronRight, Loader2, Sparkles, AlertCircle 
} from "lucide-react";
import CandidateDetails from "./CandidateDetails";

export default function RecruiterDashboard() {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [submittingJob, setSubmittingJob] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<any | null>(null);

  // New Job Form State
  const [showAddJob, setShowAddJob] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobDept, setNewJobDept] = useState("Engineering");
  const [newJobLocation, setNewJobLocation] = useState("San Francisco, CA (Hybrid)");
  const [newJobType, setNewJobType] = useState("Full-time");
  const [newJobExp, setNewJobExp] = useState("3+ years");
  const [newJobDesc, setNewJobDesc] = useState("");
  const [newJobSkills, setNewJobSkills] = useState("");
  const [formError, setFormError] = useState("");

  // Search/Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJobFilter, setSelectedJobFilter] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const analyticRes = await fetch("/api/analytics");
      const analyticData = await analyticRes.json();
      setAnalytics(analyticData);

      const candRes = await fetch("/api/candidates");
      const candData = await candRes.json();
      setCandidates(candData.candidates || []);

      const jobRes = await fetch("/api/jobs");
      const jobData = await jobRes.json();
      setJobs(jobData.jobs || []);

      const appRes = await fetch("/api/applications");
      const appData = await appRes.json();
      setApplications(appData.applications || []);

      const logRes = await fetch("/api/logs");
      const logData = await logRes.json();
      setLogs(logData.logs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle || !newJobDesc || !newJobSkills) {
      setFormError("Please fill in all required fields.");
      return;
    }

    setSubmittingJob(true);
    setFormError("");

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newJobTitle,
          department: newJobDept,
          location: newJobLocation,
          type: newJobType,
          experienceRequired: newJobExp,
          description: newJobDesc,
          skillsRequired: newJobSkills
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to post job listings.");
      }

      setJobs(prev => [data.job, ...prev]);
      setShowAddJob(false);
      // Reset form
      setNewJobTitle("");
      setNewJobDesc("");
      setNewJobSkills("");
      
      // Refresh analytics
      fetchDashboardData();
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleStatusChange = (appId: string, newStatus: string) => {
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    if (selectedApplication && selectedApplication.id === appId) {
      setSelectedApplication(prev => ({ ...prev, status: newStatus }));
    }
    fetchDashboardData(); // reload stats
  };

  const handleOpenDetails = (candidate: any) => {
    setSelectedCandidate(candidate);
    const app = applications.find(a => a.candidateId === candidate.id);
    setSelectedApplication(app || null);
  };

  const filteredCandidates = candidates.filter(cand => {
    const matchesSearch = cand.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          cand.skills.some((s: string) => s.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (selectedJobFilter) {
      const app = applications.find(a => a.candidateId === cand.id);
      return matchesSearch && app?.jobId === selectedJobFilter;
    }
    return matchesSearch;
  });

  if (loading || !analytics) {
    return (
      <div className="flex flex-col justify-center items-center py-24 space-y-3">
        <Loader2 className="animate-spin h-10 w-10 text-indigo-600" />
        <p className="text-xs text-slate-500 font-medium">Synthesizing recruiter analytics, compiling index states...</p>
      </div>
    );
  }

  return (
    <div id="recruiter-dashboard-container" className="space-y-8">
      
      {/* 1. Metric widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Total Candidates</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{analytics.totalCandidates}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-xl border border-sky-100">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Screened Profiles</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{analytics.totalApplications}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Active Listings</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{jobs.length}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Avg ATS Score</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5 block">{analytics.avgAtsScore}%</span>
          </div>
        </div>
      </div>

      {/* 2. Bento charts & metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top skills */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            Top Skills In Sourced Pools
          </h3>
          <div className="space-y-3.5">
            {analytics.topSkills.map((sk: any, i: number) => {
              const maxCount = analytics.topSkills[0]?.count || 1;
              const pct = (sk.count / maxCount) * 100;
              return (
                <div key={sk.name} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{sk.name}</span>
                    <span className="text-slate-400">{sk.count} Candidates</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hiring pipeline */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            Hiring Funnel Metrics
          </h3>
          <div className="space-y-4">
            {[
              { stage: "Applied", val: analytics.funnelStages.Applied, color: "bg-indigo-600" },
              { stage: "Screening", val: analytics.funnelStages.Screening, color: "bg-sky-600" },
              { stage: "Interviewing", val: analytics.funnelStages.Interviewing, color: "bg-amber-600" },
              { stage: "Offered", val: analytics.funnelStages.Offered, color: "bg-emerald-600" },
              { stage: "Rejected", val: analytics.funnelStages.Rejected, color: "bg-red-500" },
            ].map(item => {
              const totalApps = analytics.totalApplications || 1;
              const pct = (item.val / totalApps) * 100;
              return (
                <div key={item.stage} className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{item.stage}</span>
                    <span className="text-slate-500">{item.val} Applications</span>
                  </div>
                  <div className="w-full bg-slate-100 h-4 rounded-lg overflow-hidden flex">
                    <div className={`${item.color} h-full text-[9px] font-bold text-white text-right pr-2 flex items-center justify-end rounded-lg`} style={{ width: `${Math.max(pct, 12)}%` }}>
                      {Math.round(pct)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sourced demographics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            Candidate Demographics
          </h3>
          
          <div className="space-y-4 text-xs">
            <div>
              <h4 className="font-bold text-slate-500 uppercase text-[10px] tracking-wider mb-2">Experience Breakdown</h4>
              <div className="space-y-2">
                {Object.entries(analytics.expDistribution).map(([label, val]: any) => (
                  <div key={label} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="text-slate-600 font-semibold">{label}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-500 uppercase text-[10px] tracking-wider mb-2">Education Levels</h4>
              <div className="space-y-2">
                {Object.entries(analytics.eduDistribution).map(([label, val]: any) => (
                  <div key={label} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="text-slate-600 font-semibold">{label}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Job Listings & creation form */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-950">Active Job Postings</h3>
            <p className="text-xs text-slate-500 mt-0.5">Manage recruitment standards and target tags</p>
          </div>
          <button
            id="add-job-btn"
            onClick={() => setShowAddJob(!showAddJob)}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer transition-colors flex items-center gap-1 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Post New Listing</span>
          </button>
        </div>

        {showAddJob && (
          <form onSubmit={handlePostJob} className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase">New Position Parameters</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Position Title *</label>
                <input
                  id="new-job-title"
                  type="text"
                  required
                  placeholder="e.g. Senior Backend / Python Engineer"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <input
                  id="new-job-dept"
                  type="text"
                  value={newJobDept}
                  onChange={(e) => setNewJobDept(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location Details</label>
                <input
                  id="new-job-loc"
                  type="text"
                  value={newJobLocation}
                  onChange={(e) => setNewJobLocation(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contract Model</label>
                <select
                  id="new-job-type"
                  value={newJobType}
                  onChange={(e) => setNewJobType(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Part-time">Part-time</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Experience Scope Required</label>
                <input
                  id="new-job-exp"
                  type="text"
                  value={newJobExp}
                  onChange={(e) => setNewJobExp(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Required Competencies (Comma Separated) *</label>
                <input
                  id="new-job-skills"
                  type="text"
                  required
                  placeholder="e.g. Python, FastAPI, Docker, Redis"
                  value={newJobSkills}
                  onChange={(e) => setNewJobSkills(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1">Core Position Description *</label>
              <textarea
                id="new-job-desc"
                rows={4}
                required
                placeholder="Detail core goals, day-to-day architecture tasks, and expected team collaborations..."
                value={newJobDesc}
                onChange={(e) => setNewJobDesc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>

            {formError && (
              <div className="text-red-600 text-xs py-1.5 px-3 bg-red-50 border border-red-200 rounded-lg">
                {formError}
              </div>
            )}

            <div className="flex justify-end gap-2 text-xs">
              <button
                id="cancel-job-btn"
                type="button"
                onClick={() => setShowAddJob(false)}
                className="px-4 py-2 border border-slate-300 hover:border-slate-400 rounded-lg font-semibold text-slate-700 bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="submit-job-btn"
                type="submit"
                disabled={submittingJob}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg font-bold cursor-pointer"
              >
                {submittingJob ? "Posting..." : "Create Listing"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {jobs.map(j => (
            <div key={j.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-slate-900 text-sm">{j.title}</h4>
                  <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-[10px] shrink-0">{j.department}</span>
                </div>
                <p className="text-slate-400 mt-0.5">{j.location} • {j.type} • {j.experienceRequired}</p>
                <p className="text-slate-600 mt-2 leading-relaxed line-clamp-3">{j.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-200 mt-2 flex flex-wrap gap-1">
                {j.skillsRequired.map((s: string) => (
                  <span key={s} className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-semibold">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Sourced Candidates workspace & table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Table Filters */}
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-950">Screened Candidate Profiles</h3>
            <p className="text-xs text-slate-500 mt-0.5">Comprehensive matching index and intelligence twins</p>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="search-candidates-input"
                type="text"
                placeholder="Search candidates/skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs bg-white placeholder-slate-400 w-52"
              />
            </div>

            {/* Filter by Job */}
            <select
              id="filter-job-dropdown"
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white text-slate-600"
            >
              <option value="">All Job Matches</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Candidate table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-xs text-left text-slate-600 border-collapse">
            <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Candidate Details</th>
                <th className="px-6 py-3.5">Assigned Target Role</th>
                <th className="px-6 py-3.5 text-center">ATS Match</th>
                <th className="px-6 py-3.5">Est. Tier</th>
                <th className="px-6 py-3.5">Integrity</th>
                <th className="px-6 py-3.5">Application Date</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 italic">
                    No candidate profiles match current criteria tags. Try clearing filters or adding more profiles.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map(c => {
                  const app = applications.find(a => a.candidateId === c.id);
                  const matchedJob = jobs.find(j => j.id === app?.jobId);
                  
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 text-sm">{c.name}</div>
                        <div className="text-slate-400 mt-0.5">{c.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        {matchedJob ? (
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-800">{matchedJob.title}</span>
                            <span className="block text-[10px] text-indigo-600 font-bold">{app?.status}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned Sourcing</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {app?.atsScore ? (
                          <span className={`px-2 py-1 rounded-lg text-xs font-bold border ${
                            app.atsScore.totalScore >= 85 
                              ? "text-emerald-700 bg-emerald-50 border-emerald-100" 
                              : app.atsScore.totalScore >= 70 
                                ? "text-amber-700 bg-amber-50 border-amber-100" 
                                : "text-red-700 bg-red-50 border-red-100"
                          }`}>
                            {app.atsScore.totalScore}%
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {c.digitalTwin?.estimatedSkillLevel || "Mid"}
                      </td>
                      <td className="px-6 py-4 font-bold text-emerald-600">
                        {c.truthfulness?.confidenceScore || 90}%
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          id={`view-candidate-details-${c.id}`}
                          onClick={() => handleOpenDetails(c)}
                          className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg cursor-pointer transition-colors inline-flex items-center gap-1 font-semibold text-[11px]"
                          title="Open Comprehensive AI Analysis"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Analyze</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Recruiter Audit Logs */}
      <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-800 pb-3">
          <ShieldCheck className="h-4 w-4 text-indigo-400" />
          Enterprise Audit Logs &amp; Integrity Record
        </h3>
        <div className="max-h-48 overflow-y-auto space-y-3 font-mono text-[11px] pr-2 scrollbar-thin">
          {logs.map(log => (
            <div key={log.id} className="flex justify-between border-b border-slate-800 pb-2 last:border-b-0 last:pb-0 gap-4">
              <div className="space-y-0.5">
                <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                <span className="text-indigo-400 font-bold">{log.userName}</span>{" "}
                <span className="text-slate-400">({log.action}):</span>{" "}
                <span className="text-slate-200">{log.details}</span>
              </div>
              <span className="text-indigo-400/60 font-semibold shrink-0">{log.id}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Candidate Details Modal Trigger */}
      {selectedCandidate && (
        <CandidateDetails
          candidate={selectedCandidate}
          application={selectedApplication}
          onClose={() => {
            setSelectedCandidate(null);
            setSelectedApplication(null);
          }}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
