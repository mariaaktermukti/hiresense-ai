import React, { useState, useEffect } from "react";
import { 
  Play, BookOpen, Briefcase, Award, Loader2, Bot, ArrowRight, CheckCircle, 
  RefreshCw, AlertCircle, Sparkles, ChevronRight 
} from "lucide-react";
import { InterviewSession, Job, Candidate } from "../types";

interface InterviewPanelProps {
  candidateId?: string; // If candidate is logged in, pass their candidateId
}

export default function InterviewPanel({ candidateId }: InterviewPanelProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState(candidateId || "");
  const [selectedJobId, setSelectedJobId] = useState("");
  
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // If candidate is logged in, use their ID
    if (candidateId) {
      setSelectedCandidateId(candidateId);
    }
    fetchMeta();
  }, [candidateId]);

  const fetchMeta = async () => {
    try {
      const candRes = await fetch("/api/candidates");
      const candData = await candRes.json();
      setCandidates(candData.candidates || []);
      if (!candidateId && candData.candidates?.length > 0) {
        setSelectedCandidateId(candData.candidates[0].id);
      }

      const jobRes = await fetch("/api/jobs");
      const jobData = await jobRes.json();
      setJobs(jobData.jobs || []);
      if (jobData.jobs?.length > 0) {
        setSelectedJobId(jobData.jobs[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartInterview = async () => {
    if (!selectedCandidateId || !selectedJobId) {
      setError("Please select both a candidate profile and a target job listing.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/interviews/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: selectedCandidateId, jobId: selectedJobId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to start interview");
      }

      setSession(data.session);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || !session || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/interviews/sessions/${session.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: answer.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save answer");
      }

      setSession(data.session);
      setAnswer("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getScoreColor = (score?: number) => {
    if (score === undefined) return "text-slate-400";
    if (score >= 85) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 70) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-red-600 bg-red-50 border-red-100";
  };

  const activeQuestion = session?.questions[session.currentQuestionIndex];
  const answeredQuestions = session?.answers || [];

  return (
    <div id="interview-simulation-workspace" className="max-w-4xl mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[500px] flex flex-col justify-between">
      
      {/* 1. Setup screen */}
      {!session && (
        <div className="space-y-6 my-auto">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <div className="inline-flex p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-2 border border-indigo-100">
              <Sparkles className="h-6 w-6 animate-pulse" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Adaptive AI Mock Technical Interview</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Generate customizable screening simulations mapped 1-to-1 with candidate experience vectors and target job descriptions. Evaluates technical depth, STAR behavioral patterns, and logic on the fly.
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {/* Candidate select - only show if recruiter is configuring */}
            {!candidateId ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Select Interview Candidate</label>
                <select
                  id="select-candidate-dropdown"
                  value={selectedCandidateId}
                  onChange={(e) => setSelectedCandidateId(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                >
                  <option value="">Select Candidate...</option>
                  {candidates.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.experienceYears} yrs experience)</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-100">
                <span className="text-[10px] font-bold text-indigo-500 uppercase leading-none block">Candidate Candidate</span>
                <span className="text-xs font-bold text-slate-800 mt-1 block">
                  {candidates.find(c => c.id === selectedCandidateId)?.name || "Matching Profile"}
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Target Job Description</label>
              <select
                id="select-job-dropdown"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white"
              >
                <option value="">Select Job Listing...</option>
                {jobs.map(j => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-xs py-2 px-4 bg-red-50 border border-red-200 rounded-lg max-w-md mx-auto text-center flex items-center gap-1.5 justify-center">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="text-center">
            <button
              id="start-interview-btn"
              onClick={handleStartInterview}
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm hover:shadow cursor-pointer transition-all inline-flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 text-white" />
                  <span>Configuring custom questions with Gemini...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Initialize Technical Interview</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 2. Active Interview Sequence */}
      {session && session.status !== "completed" && activeQuestion && (
        <div className="space-y-6 flex-1 flex flex-col justify-between">
          
          {/* Progress header */}
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">Question {session.currentQuestionIndex + 1} of {session.questions.length}</span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">Focus Module: <span className="capitalize text-indigo-600">{activeQuestion.type} evaluation</span></h3>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 uppercase">
              Live Evaluation
            </span>
          </div>

          {/* Question Display */}
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex gap-4 items-start shadow-sm">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-sm">
              ?
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-relaxed">{activeQuestion.question}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-[10px] text-slate-400 font-semibold uppercase self-center mr-1">Interviewer listening criteria:</span>
                {activeQuestion.idealAnswerCriteria.map((c, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-500 text-[9px] font-semibold">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Answer input */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase pl-0.5">Your Response Answer</label>
            <textarea
              id="interview-answer-textarea"
              rows={5}
              required
              disabled={submitting}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Structure your answer clearly. Highlight specific tools, database structures, or previous projects where you resolved similar technical tasks. Use STAR methodology if appropriate."
              className="w-full px-4 py-3 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs placeholder-slate-400 leading-relaxed"
            />
          </div>

          {error && (
            <div className="text-red-600 text-xs py-2 px-4 bg-red-50 border border-red-200 rounded-lg text-center">
              {error}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              id="submit-answer-btn"
              onClick={handleSubmitAnswer}
              disabled={submitting || !answer.trim()}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4" />
                  <span>Evaluating answer constructs...</span>
                </>
              ) : (
                <>
                  <span>Submit Answer &amp; Continue</span>
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 3. Completed Interview Summary */}
      {session && session.status === "completed" && (
        <div className="space-y-6">
          <div className="text-center space-y-2 border-b border-slate-100 pb-5">
            <div className="inline-flex p-3 bg-emerald-50 text-emerald-600 rounded-xl mb-1 border border-emerald-100">
              <CheckCircle className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Technical Screening Completed</h2>
            <p className="text-xs text-slate-500">The grading engine has finalized metrics and generated constructive feedback.</p>
          </div>

          {/* Overall score and feedback */}
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-6 shadow-sm">
            <div className="text-center md:border-r border-slate-200 pr-0 md:pr-4 flex flex-col justify-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Overall Interview Rating</span>
              <div className="mt-2 text-4xl font-extrabold text-indigo-600">
                {session.overallScore}%
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Weighted average across modules</p>
            </div>
            <div className="md:col-span-3 text-xs leading-relaxed self-center">
              <h4 className="font-bold text-slate-800 mb-1 flex items-center gap-1"><Bot className="h-4 w-4 text-indigo-500" /> Executive Evaluation Synthesis</h4>
              <p className="text-slate-600 italic">"{session.overallFeedback}"</p>
            </div>
          </div>

          {/* Detailed Question breakdown */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase">Itemized Performance Breakdown</h3>
            <div className="space-y-3">
              {session.answers.map((ans, i) => (
                <div key={i} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2 text-xs">
                  <div className="flex justify-between items-start gap-4">
                    <span className="font-bold text-slate-800 leading-relaxed">Q{i + 1}: {ans.question}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${getScoreColor(ans.score)}`}>
                      Score: {ans.score}/100
                    </span>
                  </div>
                  <div className="bg-slate-50/50 p-2.5 rounded border border-slate-100 leading-relaxed text-slate-500 font-medium">
                    <span className="text-slate-400 font-semibold">Your Answer:</span> "{ans.answer}"
                  </div>
                  <p className="text-slate-600 leading-relaxed pl-1"><span className="font-bold text-indigo-600">AI Feedback:</span> {ans.feedback}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Restart button */}
          <div className="text-center pt-4 border-t border-slate-100">
            <button
              id="restart-interview-btn"
              onClick={() => {
                setSession(null);
                setAnswer("");
              }}
              className="px-5 py-2 border border-slate-300 hover:border-slate-400 bg-white text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold shadow-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Configure New Session</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
