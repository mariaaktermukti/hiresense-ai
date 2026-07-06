import React, { useState, useEffect, useRef } from "react";
import { 
  Send, Sparkles, MessageSquare, Plus, Loader2, Bot, User, 
  HelpCircle, Trash, Code, Layers, FileText, ArrowRight 
} from "lucide-react";

export default function HiringCopilot() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [activeSession, setActiveSession] = useState<any | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested queries for Recruiter Copilot
  const suggestions = [
    "I need a Python backend engineer with FastAPI, Docker and PostgreSQL.",
    "Who knows FastAPI?",
    "Compare Maria and John.",
    "Show candidates with Docker.",
    "Who has an AWS certification?"
  ];

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/copilot/sessions");
      const data = await res.json();
      setSessions(data.sessions || []);
      if (data.sessions && data.sessions.length > 0) {
        setActiveSession(data.sessions[0]);
      } else {
        // Create an initial session if none exist
        handleCreateSession();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    try {
      const res = await fetch("/api/copilot/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: `AI Screening Session #${sessions.length + 1}` }),
      });
      const data = await res.json();
      setSessions(prev => [...prev, data.session]);
      setActiveSession(data.session);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || !activeSession || submitting) return;
    
    const userMsg = messageText;
    setInput("");
    setSubmitting(true);

    // Optimistically update active session message state on UI
    const updatedMsgs = [...(activeSession.messages || []), { role: "user", content: userMsg, timestamp: new Date().toISOString() }];
    setActiveSession(prev => ({ ...prev, messages: updatedMsgs }));

    try {
      const res = await fetch(`/api/copilot/sessions/${activeSession.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });

      const data = await res.json();
      if (data.session) {
        setActiveSession(data.session);
        // Sync back to sessions list
        setSessions(prev => prev.map(s => s.id === data.session.id ? data.session : s));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  // Render markdown blocks naively with clean spacing
  const renderMessageContent = (content: string) => {
    return (
      <div className="space-y-2 text-xs leading-relaxed text-slate-700 whitespace-pre-line">
        {content}
      </div>
    );
  };

  return (
    <div id="hiring-copilot-workspace" className="flex h-[calc(100vh-140px)] bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      
      {/* Session sidebar */}
      <div className="w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Copilot Conversations</span>
          <button 
            id="new-chat-btn"
            onClick={handleCreateSession} 
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-400 transition-colors cursor-pointer"
            title="Create new conversation"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin h-5 w-5 text-indigo-400" />
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center text-slate-500 py-6 text-xs">No active threads</div>
          ) : (
            sessions.map(s => (
              <button
                id={`chat-session-${s.id}`}
                key={s.id}
                onClick={() => setActiveSession(s)}
                className={`w-full text-left p-3 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                  activeSession?.id === s.id 
                    ? "bg-indigo-600 text-white" 
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="truncate">{s.title}</span>
              </button>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-800 text-[10px] text-slate-400 bg-slate-950/40">
          <p className="font-bold text-indigo-400 uppercase">RAG Semantic Layer Active</p>
          <p className="mt-0.5 leading-relaxed">System integrates resume profiles and JD documents automatically inside Gemini query instructions.</p>
        </div>
      </div>

      {/* Chat pane */}
      <div className="flex-1 flex flex-col bg-white">
        
        {/* Chat header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">AI Hiring Copilot</h3>
              <p className="text-[10px] text-slate-500">Query your candidate database semantically with smart rankings</p>
            </div>
          </div>
        </div>

        {/* Messages view */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
          {activeSession?.messages && activeSession.messages.length > 0 ? (
            activeSession.messages.map((m: any, idx: number) => (
              <div 
                key={idx} 
                className={`flex gap-3 max-w-3xl ${m.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
              >
                <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm ${
                  m.role === "user" ? "bg-indigo-600" : "bg-slate-800"
                }`}>
                  {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div className={`p-4 rounded-2xl border text-xs max-w-2xl ${
                  m.role === "user" 
                    ? "bg-indigo-600 text-white border-transparent shadow-sm" 
                    : "bg-white border-slate-200 text-slate-800 shadow-sm"
                }`}>
                  {m.role === "user" ? (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  ) : (
                    renderMessageContent(m.content)
                  )}
                  <span className={`block text-[9px] mt-2 text-right ${
                    m.role === "user" ? "text-indigo-200" : "text-slate-400"
                  }`}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col justify-center items-center text-center max-w-lg mx-auto space-y-4">
              <Bot className="h-10 w-10 text-indigo-600 animate-bounce" />
              <div>
                <h4 className="text-base font-bold text-slate-900">Interactive Talent Sourcing Core</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Start typing to run advanced semantic queries across resumes. The AI instantly scans keywords, checks experience timelines, calculates match parameters, and yields recommendations.
                </p>
              </div>

              {/* Floating suggested commands */}
              <div className="w-full pt-4 space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase text-left pl-1">Suggested screening prompts</p>
                <div className="grid grid-cols-1 gap-2">
                  {suggestions.map((sug, i) => (
                    <button
                      id={`suggested-prompt-${i}`}
                      key={i}
                      onClick={() => handleSendMessage(sug)}
                      className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 bg-white hover:bg-indigo-50/20 text-slate-700 hover:text-indigo-900 text-xs font-semibold cursor-pointer transition-all flex items-center justify-between"
                    >
                      <span className="truncate">{sug}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {submitting && (
            <div className="flex gap-3 max-w-xl">
              <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-white shrink-0">
                <Bot className="h-4 w-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-500 shadow-sm flex items-center gap-2">
                <Loader2 className="animate-spin h-3.5 w-3.5 text-indigo-600" />
                <span>Scanning resumes database, indexing vector states...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input box */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }} 
            className="flex gap-2"
          >
            <input
              id="copilot-chat-input"
              type="text"
              required
              disabled={submitting || !activeSession}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Copilot: 'Compare candidates who know FastAPI' or 'Who has Docker certification?'"
              className="flex-1 px-4 py-2.5 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl text-xs placeholder-slate-400"
            />
            <button
              id="send-chat-btn"
              type="submit"
              disabled={submitting || !input.trim() || !activeSession}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl font-bold text-xs cursor-pointer transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Query</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
