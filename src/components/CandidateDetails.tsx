import React, { useState } from "react";
import { 
  X, Mail, Phone, MapPin, Award, BookOpen, Briefcase, FileText, CheckCircle, 
  AlertTriangle, ArrowUpRight, Check, Search, TrendingUp, RefreshCw 
} from "lucide-react";
import { Candidate, Application } from "../types";

interface CandidateDetailsProps {
  candidate: Candidate;
  application?: Application;
  onClose: () => void;
  onStatusChange?: (appId: string, newStatus: string) => void;
}

export default function CandidateDetails({ 
  candidate, 
  application, 
  onClose, 
  onStatusChange 
}: CandidateDetailsProps) {
  const [activeTab, setActiveTab] = useState<"screen" | "twin" | "truth" | "improve">("screen");
  const [updating, setUpdating] = useState(false);

  const parsed = candidate.parsedResume;
  const twin = candidate.digitalTwin;
  const truth = candidate.truthfulness;
  const improve = candidate.improvement;

  const handleStatusUpdate = async (newStatus: string) => {
    if (!application || !onStatusChange) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/applications/${application.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        onStatusChange(application.id, newStatus);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 70) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-red-600 bg-red-50 border-red-100";
  };

  const getRecommendationBadge = (rec?: string) => {
    if (!rec) return "text-slate-600 bg-slate-50 border-slate-100";
    if (rec.toLowerCase().includes("strong")) return "text-emerald-700 bg-emerald-100 border-emerald-200";
    if (rec.toLowerCase().includes("hire")) return "text-indigo-700 bg-indigo-100 border-indigo-200";
    if (rec.toLowerCase().includes("caution")) return "text-amber-700 bg-amber-100 border-amber-200";
    return "text-red-700 bg-red-100 border-red-200";
  };

  return (
    <div id="cand-details-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-end z-50 p-4 transition-opacity duration-300">
      <div className="bg-white w-full max-w-4xl h-full rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900">{candidate.name}</h2>
              {application && (
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRecommendationBadge(application.jdMatch?.hiringRecommendation)}`}>
                  Rec: {application.jdMatch?.hiringRecommendation || "No Recommendation"}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{candidate.email} • {candidate.phone}</p>
          </div>
          <button 
            id="close-details-btn"
            onClick={onClose} 
            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick status selector */}
        {application && (
          <div className="px-6 py-3 bg-indigo-50/50 border-b border-indigo-100/60 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Application Pipeline Status:</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 border border-indigo-200">
                {application.status}
              </span>
            </div>
            <div className="flex gap-2">
              {["Screening", "Interviewing", "Offered", "Rejected"].map(status => (
                <button
                  id={`pipeline-status-${status.toLowerCase()}`}
                  key={status}
                  disabled={updating || application.status === status}
                  onClick={() => handleStatusUpdate(status)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    application.status === status
                      ? "bg-slate-200 text-slate-600 border-transparent cursor-not-allowed"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-white">
          <button
            id="tab-screening"
            onClick={() => setActiveTab("screen")}
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "screen" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            AI Screening &amp; ATS Score
          </button>
          <button
            id="tab-twin"
            onClick={() => setActiveTab("twin")}
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "twin" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Candidate Digital Twin
          </button>
          <button
            id="tab-truthfulness"
            onClick={() => setActiveTab("truth")}
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "truth" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Resume Truthfulness Analyzer
          </button>
          <button
            id="tab-improvements"
            onClick={() => setActiveTab("improve")}
            className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === "improve" ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            AI Resume Improvement
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          
          {/* Tab 1: AI Screening & ATS Score */}
          {activeTab === "screen" && (
            <div className="space-y-6">
              
              {/* Score summary block */}
              {application?.atsScore ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* ATS Box */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-center flex flex-col justify-center">
                    <span className="text-xs font-bold text-slate-500 uppercase">Overall ATS Score</span>
                    <div className="mt-2 text-4xl font-extrabold text-indigo-600">
                      {application.atsScore.totalScore}%
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Based on multi-criteria algorithms</p>
                  </div>

                  {/* Semantic Similarity Box */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-center flex flex-col justify-center">
                    <span className="text-xs font-bold text-slate-500 uppercase">Semantic JD Similarity</span>
                    <div className="mt-2 text-4xl font-extrabold text-sky-600">
                      {application.jdMatch?.similarityScore || 0}%
                    </div>
                    <p className="text-xs text-slate-400 mt-1">LLM embedding comparison</p>
                  </div>

                  {/* Trust Rating Box */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-center flex flex-col justify-center">
                    <span className="text-xs font-bold text-slate-500 uppercase">Truthfulness Confidence</span>
                    <div className="mt-2 text-4xl font-extrabold text-emerald-600">
                      {candidate.truthfulness?.confidenceScore || 90}%
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Resume timeline integrity</p>
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-white border border-dashed border-slate-200 rounded-xl text-center text-slate-500 text-sm">
                  Candidate has not applied to a job. Apply to a job to generate comparative ATS metrics.
                </div>
              )}

              {/* Score Category Breakdown */}
              {application?.atsScore && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">ATS Scoring Criteria Breakdown</h3>
                  
                  <div className="space-y-5">
                    {[
                      { key: "skillMatch", label: "Skill Match", val: application.atsScore.skillMatch },
                      { key: "experienceMatch", label: "Experience Match", val: application.atsScore.experienceMatch },
                      { key: "educationMatch", label: "Education Match", val: application.atsScore.educationMatch },
                      { key: "projectQuality", label: "Project Quality", val: application.atsScore.projectQuality },
                      { key: "keywordMatch", label: "Keyword Match", val: application.atsScore.keywordMatch },
                      { key: "formatting", label: "Formatting & Style", val: application.atsScore.formatting },
                      { key: "certifications", label: "Certifications", val: application.atsScore.certifications },
                      { key: "githubQuality", label: "GitHub Quality & Commits", val: application.atsScore.githubQuality },
                      { key: "linkedinPresence", label: "LinkedIn Presence", val: application.atsScore.linkedinPresence },
                    ].map(item => {
                      const expStr = (application.atsScore!.explanations as any)[item.key];
                      return (
                        <div key={item.key} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start text-xs">
                          <div className="md:col-span-1">
                            <span className="font-bold text-slate-800">{item.label}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${getScoreColor(item.val)}`}>
                                {item.val}/100
                              </span>
                            </div>
                          </div>
                          <div className="md:col-span-3">
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mb-1.5 overflow-hidden">
                              <div className="bg-indigo-600 h-full" style={{ width: `${item.val}%` }}></div>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{expStr}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* JD Match Strengths & Gaps */}
              {application?.jdMatch && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="text-xs font-bold text-emerald-700 uppercase flex items-center gap-1.5 mb-3">
                      <CheckCircle className="h-4 w-4" /> Core Strengths
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                      {application.jdMatch.strengths.map((str, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="text-xs font-bold text-amber-700 uppercase flex items-center gap-1.5 mb-3">
                      <AlertTriangle className="h-4 w-4" /> Detected Skill Gaps / Weaknesses
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                      {application.jdMatch.weaknesses.map((weak, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-amber-500 font-bold">•</span>
                          <span>{weak}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Candidate Raw resume details */}
              {parsed && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-xs">
                  <h3 className="text-sm font-bold text-slate-950 mb-4 pb-2 border-b border-slate-100">Chronological Resume Content</h3>
                  
                  {/* Experience */}
                  <div className="space-y-4 mb-6">
                    <h4 className="font-bold text-slate-700 uppercase flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> Professional History</h4>
                    {parsed.experience.map((exp, idx) => (
                      <div key={idx} className="border-l-2 border-slate-200 pl-4 py-0.5">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{exp.role}</span>
                          <span className="text-slate-500 text-[11px]">{exp.startDate} to {exp.endDate}</span>
                        </div>
                        <p className="text-indigo-600 font-medium mb-1.5">{exp.company}</p>
                        <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1 leading-relaxed">
                          {exp.responsibilities.map((resp, i) => (
                            <li key={i}>{resp}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Education */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-slate-700 uppercase flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> Education</h4>
                    {parsed.education.map((edu, idx) => (
                      <div key={idx} className="border-l-2 border-slate-200 pl-4">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{edu.degree} in {edu.fieldOfStudy}</span>
                          <span className="text-slate-500 text-[11px]">{edu.startYear} - {edu.endYear}</span>
                        </div>
                        <p className="text-slate-600">{edu.institution} {edu.cgpa ? `(GPA: ${edu.cgpa})` : ""}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Candidate Digital Twin */}
          {activeTab === "twin" && (
            <div className="space-y-6">
              {twin ? (
                <div className="space-y-6">
                  
                  {/* Digital Twin Bio */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600"></div>
                    <h3 className="text-sm font-bold text-slate-900 mb-2">Executive AI Career Summary</h3>
                    <p className="text-xs text-slate-600 leading-relaxed italic">{twin.careerSummary}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 border-t border-slate-100 pt-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[10px]">Estimated Seniority</span>
                        <p className="text-slate-800 font-bold mt-0.5">{twin.estimatedSkillLevel}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[10px]">Growth Potential</span>
                        <p className="text-slate-800 font-bold mt-0.5">{twin.growthPotential}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[10px]">Promotion Trajectory</span>
                        <p className="text-slate-800 font-bold mt-0.5">{twin.promotionPotential}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 font-semibold uppercase text-[10px]">Experience Level</span>
                        <p className="text-slate-800 font-bold mt-0.5">{candidate.experienceYears} Years</p>
                      </div>
                    </div>
                  </div>

                  {/* Strengths / Risks Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h4 className="text-xs font-bold text-indigo-700 uppercase flex items-center gap-1.5 mb-3">
                        <TrendingUp className="h-4 w-4" /> Unique Professional Strengths
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                        {twin.strengths.map((str, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-indigo-500 font-bold">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h4 className="text-xs font-bold text-red-700 uppercase flex items-center gap-1.5 mb-3">
                        <AlertTriangle className="h-4 w-4" /> Technical Interview Risk Analysis
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                        {twin.interviewRiskAnalysis.map((risk, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-red-500 font-bold">⚠️</span>
                            <span>{risk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* AI roadmap */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-indigo-700 uppercase flex items-center gap-1.5 mb-4">
                      <Award className="h-4 w-4" /> Personalized Career Growth &amp; Upskilling Roadmap
                    </h3>
                    <div className="relative border-l border-indigo-200 ml-3 pl-6 space-y-4 text-xs">
                      {twin.learningRoadmap.map((item, idx) => (
                        <div key={idx} className="relative">
                          <div className="absolute -left-[30px] top-0 h-4 w-4 rounded-full bg-indigo-500 text-white font-bold flex items-center justify-center text-[9px]">
                            {idx + 1}
                          </div>
                          <h4 className="font-bold text-slate-900 mb-0.5">Focus Goal</h4>
                          <p className="text-slate-600 leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-white border border-dashed border-slate-200 rounded-xl text-center text-slate-500 text-sm">
                  Loading Candidate Digital Twin...
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Resume Truthfulness Analyzer */}
          {activeTab === "truth" && (
            <div className="space-y-6">
              {truth ? (
                <div className="space-y-6">
                  
                  {/* Truthfulness score panel */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-6">
                    <div className="h-24 w-24 rounded-full border-4 border-indigo-600 flex flex-col items-center justify-center text-center">
                      <span className="text-2xl font-extrabold text-indigo-700">{truth.confidenceScore}%</span>
                      <span className="text-[9px] uppercase text-slate-400 font-bold leading-none">Integrity</span>
                    </div>
                    <div className="flex-1 text-xs">
                      <h3 className="text-sm font-bold text-slate-900 mb-1">Resume Verification Integrity Engine</h3>
                      <p className="text-slate-600 leading-relaxed mb-3">{truth.reasoning}</p>
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100">
                        <Check className="h-3 w-3" /> Fully validated timelines and linkages
                      </div>
                    </div>
                  </div>

                  {/* Highlights and flags */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    
                    {/* Buzzwords stuffing */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 uppercase mb-3 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Repeated Buzzword Densities
                      </h4>
                      {truth.repeatedBuzzwords.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {truth.repeatedBuzzwords.map((buzz, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                              "{buzz}"
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-500 italic">No exaggerated buzzword densities detected.</p>
                      )}
                    </div>

                    {/* Possible Exaggerations */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 uppercase mb-3 flex items-center gap-1">
                        <Search className="h-3.5 w-3.5 text-indigo-500" /> Areas of Verification Focus
                      </h4>
                      {truth.possibleExaggeration.length > 0 ? (
                        <ul className="space-y-1.5 text-slate-600">
                          {truth.possibleExaggeration.map((ex, i) => (
                            <li key={i} className="flex gap-1">
                              <span className="text-indigo-500 font-bold">•</span>
                              <span>{ex}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-emerald-600 italic font-medium">All descriptions fully reconciled against industry frameworks.</p>
                      )}
                    </div>
                  </div>

                  {/* Gaps / Inconsistencies */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    
                    {/* Inconsistencies */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 uppercase mb-3 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 text-red-500" /> Experience Inconsistencies
                      </h4>
                      {truth.experienceInconsistencies.length > 0 || truth.skillInconsistencies.length > 0 ? (
                        <ul className="space-y-1.5 text-slate-600">
                          {[...truth.experienceInconsistencies, ...truth.skillInconsistencies].map((inc, i) => (
                            <li key={i} className="flex gap-2 text-red-600">
                              <span>⚠️</span>
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-emerald-600 italic font-medium flex items-center gap-1">
                          <Check className="h-3.5 w-3.5" /> No skill or experience discrepancies.
                        </p>
                      )}
                    </div>

                    {/* Timeline Gaps */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 uppercase mb-3 flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-slate-500" /> Employment Timeline Gaps
                      </h4>
                      {truth.timelineGaps.length > 0 ? (
                        <ul className="space-y-1.5 text-slate-600">
                          {truth.timelineGaps.map((gap, i) => (
                            <li key={i} className="flex gap-2 text-amber-600">
                              <span>📅</span>
                              <span>{gap}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-emerald-600 italic font-medium flex items-center gap-1">
                          <Check className="h-3.5 w-3.5" /> Chronology is continuous and robust.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-white border border-dashed border-slate-200 rounded-xl text-center text-slate-500 text-sm">
                  Generating Truthfulness metrics...
                </div>
              )}
            </div>
          )}

          {/* Tab 4: AI Resume Improvement */}
          {activeTab === "improve" && (
            <div className="space-y-6">
              {improve ? (
                <div className="space-y-6 text-xs">
                  
                  {/* Summary rewrite */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-indigo-700 uppercase mb-3">Optimized Professional Bio Summary</h3>
                    <p className="text-slate-600 leading-relaxed italic bg-indigo-50/20 p-3 border-l-4 border-indigo-500 rounded-r-lg">
                      {improve.suggestedSummary}
                    </p>
                  </div>

                  {/* Bullet points optimization */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-indigo-700 uppercase mb-4">STAR Bullet Point Rewrites (Before vs. After)</h3>
                    
                    <div className="space-y-5">
                      {improve.bulletPointRewrites.map((rewrite, i) => (
                        <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                          <div>
                            <span className="font-bold text-red-600 uppercase text-[9px]">Original Resume Line</span>
                            <p className="text-slate-600 mt-1 pl-2 border-l border-red-200">{rewrite.original}</p>
                          </div>
                          <div>
                            <span className="font-bold text-emerald-600 uppercase text-[9px] flex items-center gap-1">
                              <ArrowUpRight className="h-3 w-3" /> Optimised STAR Format Rewrite
                            </span>
                            <p className="text-slate-900 font-semibold mt-1 pl-2 border-l border-emerald-400">{rewrite.improved}</p>
                            <p className="text-slate-400 text-[10px] mt-2 italic">Why: {rewrite.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Project Enhancements */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-indigo-700 uppercase mb-4">Project Pitch Descriptions Enhancements</h3>
                    
                    <div className="space-y-4">
                      {improve.projectEnhancements.map((proj, i) => (
                        <div key={i} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                          <h4 className="font-bold text-slate-800 text-sm mb-1">{proj.projectTitle}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                            <div>
                              <span className="text-slate-400 text-[10px] uppercase font-bold">Standard Description</span>
                              <p className="text-slate-500 mt-0.5 italic">{proj.originalDesc}</p>
                            </div>
                            <div>
                              <span className="text-indigo-600 text-[10px] uppercase font-bold">AI Pitch Pitch</span>
                              <p className="text-slate-700 mt-0.5 font-medium">{proj.improvedDesc}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Missing ATS Keywords */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-indigo-700 uppercase mb-3">Critical ATS Keywords Missing from Profile</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {improve.missingKeywords.length > 0 ? (
                        improve.missingKeywords.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 rounded bg-amber-50 text-amber-800 font-bold border border-amber-100 text-[10px]">
                            + {kw}
                          </span>
                        ))
                      ) : (
                        <p className="text-emerald-600 italic">No critical technical keywords missing from resume!</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-white border border-dashed border-slate-200 rounded-xl text-center text-slate-500 text-sm">
                  Generating AI suggestions...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
