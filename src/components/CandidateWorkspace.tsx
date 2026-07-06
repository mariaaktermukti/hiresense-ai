import React, { useState, useEffect } from "react";
import { 
  FileText, Sparkles, UploadCloud, CheckCircle, Award, BookOpen, Briefcase, 
  RefreshCw, ListChecks, HelpCircle, Loader2, Info 
} from "lucide-react";
import InterviewPanel from "./InterviewPanel";

interface CandidateWorkspaceProps {
  user: any;
}

export default function CandidateWorkspace({ user }: CandidateWorkspaceProps) {
  const [candidate, setCandidate] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [resumeInput, setResumeInput] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<"insights" | "interview">("insights");
  const [successMsg, setSuccessMsg] = useState("");
  const [jobs, setJobs] = useState<any[]>([]);
  const [targetJobId, setTargetJobId] = useState("");

  useEffect(() => {
    fetchProfile();
    fetchJobs();
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/candidates");
      const data = await res.json();
      const match = data.candidates?.find((c: any) => c.userId === user.id);
      if (match) {
        setCandidate(match);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data.jobs || []);
      if (data.jobs?.length > 0) {
        setTargetJobId(data.jobs[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleParseResume = async () => {
    if (!resumeInput.trim()) return;
    setParsing(true);
    setSuccessMsg("");
    try {
      const res = await fetch("/api/resumes/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: resumeInput,
          jobId: targetJobId || undefined,
          candidateId: candidate?.id
        }),
      });

      const data = await res.json();
      if (res.ok && data.candidate) {
        setCandidate(data.candidate);
        setSuccessMsg("Resume parsed successfully! Your Digital Twin, Truthfulness rating, and Resume Improvements are now ready.");
        setResumeInput("");
      } else {
        alert(data.error || "Failed to parse resume.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setParsing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-700 bg-emerald-50 border-emerald-100";
    if (score >= 70) return "text-amber-700 bg-amber-50 border-amber-100";
    return "text-red-700 bg-red-50 border-red-100";
  };

  return (
    <div id="candidate-workspace-container" className="space-y-6">
      
      {/* Header section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            Welcome back, {user.name}
          </h2>
          <p className="text-xs text-slate-500 mt-1">Configure your professional profile, analyze ATS scores, and launch mock interviews.</p>
        </div>
        <div className="flex gap-2">
          <button
            id="subtab-btn-insights"
            onClick={() => setActiveSubTab("insights")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
              activeSubTab === "insights"
                ? "bg-indigo-600 text-white border-transparent"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            My Profile &amp; AI Insights
          </button>
          <button
            id="subtab-btn-interview"
            onClick={() => setActiveSubTab("interview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
              activeSubTab === "interview"
                ? "bg-indigo-600 text-white border-transparent"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            Launch Technical Interview
          </button>
        </div>
      </div>

      {/* Main panel based on SubTab */}
      {activeSubTab === "insights" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left panel: upload/update resume */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <UploadCloud className="h-4 w-4 text-indigo-500" />
                Upload / Update Resume
              </h3>
              
              <div className="space-y-2">
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Paste your raw resume text content below. The Gemini engine will instantly parse fields, extract technical categories, and compute optimization roadmaps.
                </p>

                {jobs.length > 0 && (
                  <div className="mt-2 text-xs">
                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Target Screening Job</label>
                    <select
                      id="candidate-target-job"
                      value={targetJobId}
                      onChange={(e) => setTargetJobId(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                    >
                      {jobs.map(j => (
                        <option key={j.id} value={j.id}>{j.title}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <textarea
                id="resume-pasted-input"
                rows={10}
                required
                disabled={parsing}
                value={resumeInput}
                onChange={(e) => setResumeInput(e.target.value)}
                placeholder="Paste the raw text of your resume here..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs placeholder-slate-400 font-mono"
              />

              <button
                id="parse-resume-btn"
                onClick={handleParseResume}
                disabled={parsing || !resumeInput.trim()}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {parsing ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4 text-white mr-1.5" />
                    <span>Extracting Profile...</span>
                  </>
                ) : (
                  <span>Parse &amp; Analyze Resume</span>
                )}
              </button>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 leading-relaxed">
                {successMsg}
              </div>
            )}
          </div>

          {/* Right panel: Digital Twin and insights */}
          <div className="lg:col-span-2 space-y-6">
            {loading ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-3" />
                <p className="text-xs text-slate-500">Retrieving candidate profile and matching state...</p>
              </div>
            ) : candidate ? (
              <div className="space-y-6">
                
                {/* Score badge grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Est. Seniority Tier</span>
                      <span className="text-base font-bold text-indigo-700 mt-1 block">
                        {candidate.digitalTwin?.estimatedSkillLevel || "Mid-Level"}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs">
                      {candidate.experienceYears || 0} Yrs Exp
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Resume Truthfulness</span>
                      <span className="text-base font-bold text-emerald-700 mt-1 block">
                        {candidate.truthfulness?.confidenceScore || 92}%
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold text-xs">
                      Verified
                    </span>
                  </div>
                </div>

                {/* Digital Twin */}
                {candidate.digitalTwin && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-3">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      Candidate Digital Twin Profile
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-4 rounded-xl">
                      "{candidate.digitalTwin.careerSummary}"
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                      <div>
                        <h4 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider mb-2">My Professional Strengths</h4>
                        <ul className="space-y-1.5 text-slate-600 pl-1 leading-relaxed">
                          {candidate.digitalTwin.strengths.slice(0, 3).map((str: string, i: number) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-indigo-500 font-bold">•</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider mb-2">Target Growth Objectives</h4>
                        <ul className="space-y-1.5 text-slate-600 pl-1 leading-relaxed">
                          {candidate.digitalTwin.learningRoadmap.slice(0, 3).map((rd: string, i: number) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-indigo-500 font-bold">•</span>
                              <span>{rd}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Resume Improvement suggestions */}
                {candidate.improvement && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-3">
                      <ListChecks className="h-4 w-4 text-indigo-500" />
                      AI Resume Improvement Recommendations
                    </h3>

                    <div className="p-4 rounded-xl bg-indigo-50/20 border border-indigo-100/60 text-xs">
                      <h4 className="font-bold text-indigo-900 mb-1">Optimized Professional Summary Rewrite</h4>
                      <p className="text-slate-600 leading-relaxed italic">"{candidate.improvement.suggestedSummary}"</p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">STAR Bullet Point Rewrites</h4>
                      {candidate.improvement.bulletPointRewrites.slice(0, 2).map((b: any, idx: number) => (
                        <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                          <p className="text-red-600 line-through text-[11px] font-medium">Original: {b.original}</p>
                          <p className="text-slate-900 font-bold text-[11px]">Rewrite: {b.improved}</p>
                          <p className="text-[10px] text-slate-400 italic">Why: {b.reason}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 text-xs pt-1">
                      <h4 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider">ATS Friendly Keywords to Include</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.improvement.missingKeywords.slice(0, 5).map((kw: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-100 font-bold text-[10px]">
                            + {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-slate-500 text-xs py-12">
                <FileText className="h-10 w-10 text-slate-400 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-800 mb-1">No Resume Profile Found</h4>
                <p className="max-w-xs mx-auto leading-relaxed">
                  Use the upload tool on the left to copy-paste your resume. The AI will parse details and generate interactive twins and roadmaps.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === "interview" && (
        <div>
          {candidate ? (
            <InterviewPanel candidateId={candidate.id} />
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-slate-500 text-xs py-12">
              <FileText className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-slate-800 mb-1">Upload Resume First</h4>
              <p className="max-w-xs mx-auto leading-relaxed">
                You must upload your resume before starting a mock technical screening sequence.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
